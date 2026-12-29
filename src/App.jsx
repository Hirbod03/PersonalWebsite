import { lazy } from 'react'
import './App.css'
import LoadBoundary from './common/LoadBoundary.jsx'
import LoadError from './common/LoadError.jsx'
import useHashTarget from './common/useHashTarget.js'
import useTitle from './common/useTitle.js'
import { enabledSections, isEnabled } from './sections.config'

// Eager components (above the fold)
import Navbar from './sections/navBar/navBar'
import Hero from './sections/Hero/Hero'

// Lazy-load below-the-fold sections to shorten the critical path
const Experience = lazy(() => import('./sections/Experience/Experience'))
const Projects = lazy(() => import('./sections/Projects/Projects'))
const Skills = lazy(() => import('./sections/Skills/Skills'))
const Contact = lazy(() => import('./sections/Contact/Contact'))
const Footer = lazy(() => import('./sections/Footer/Footer'))
const BackToTopButton = lazy(() => import('./sections/BackToTop/BackToTopButton'))

const SectionPlaceholder = ({ minHeight }) => (
   <div style={{ minHeight, width: '100%' }} aria-hidden="true" />
)

// Renders nothing if the section is turned off in sections.config.js
const LazySection = ({ id, minHeight, children }) => {
   const section = enabledSections.find(s => s.id === id)
   if (!section) return null
   return (
      <LoadBoundary
         loading={<SectionPlaceholder minHeight={minHeight} />}
         failed={<section id={id} className="section"><LoadError name={section.label} /></section>}
      >
         {children}
      </LoadBoundary>
   )
}

function App() {
   useTitle('Hirbod | Quality Engineer')
   useHashTarget()

   return (
      <>
         <a href="#main" className="skipLink">Skip to content</a>
         <Navbar />
         {/* Focusable from code, for the skip link and the back to top button */}
         <main id="main" tabIndex={-1} aria-label="Main content">
            {/* Each section component renders its own <section id="..."> */}
            {isEnabled('hero') && <Hero />}
            <LazySection id="experience" minHeight="520px"><Experience /></LazySection>
            <LazySection id="projects" minHeight="900px"><Projects /></LazySection>
            <LazySection id="skills" minHeight="320px"><Skills /></LazySection>
            <LazySection id="contact" minHeight="480px"><Contact /></LazySection>
         </main>
         <LoadBoundary><Footer /></LoadBoundary>
         <LoadBoundary><BackToTopButton /></LoadBoundary>
      </>
   )
}

export default App
