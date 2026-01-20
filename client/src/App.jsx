import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { ResumeProvider } from './context/ResumeContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Upload from './pages/Upload'
import ManualEntry from './pages/ManualEntry'
import Enhancement from './pages/Enhancement'
import Templates from './pages/Templates'
import Generate from './pages/Generate'
import Dashboard from './pages/Dashboard'

function App() {
  return (
    <ResumeProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/manual" element={<ManualEntry />} />
          <Route path="/enhance" element={<Enhancement />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </Layout>
    </ResumeProvider>
  )
}

export default App