import React, { lazy } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import App from './App.jsx'
import LoadBoundary from './common/LoadBoundary.jsx'
import LoadError from './common/LoadError.jsx'
import { ThemeProvider } from './common/ThemeContext.jsx'

// In their own files, so the home page doesn't download them
const PitchViz = lazy(() => import('./pages/PitchViz/PitchViz.jsx'))
const NotFound = lazy(() => import('./pages/NotFound/NotFound.jsx'))

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <LoadBoundary failed={<main className="section"><LoadError name="This page" /></main>}>
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/pitchviz" element={<PitchViz />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </LoadBoundary>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
)
