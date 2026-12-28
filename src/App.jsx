import { Suspense, lazy } from 'react'
import './App.css'
import { isEnabled } from './sections.config'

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

function App() {
   return (
      <>
         <Navbar />
         <main aria-label="Main content">
            {/* Each section component renders its own <section id="..."> */}
            {isEnabled('hero') && <Hero />}
            {isEnabled('experience') && (
               <Suspense fallback={<SectionPlaceholder minHeight="520px" />}>
                  <Experience />
               </Suspense>
            )}
            {isEnabled('projects') && (
               <Suspense fallback={<SectionPlaceholder minHeight="900px" />}>
                  <Projects />
               </Suspense>
            )}
            {isEnabled('skills') && (
               <Suspense fallback={<SectionPlaceholder minHeight="320px" />}>
                  <Skills />
               </Suspense>
            )}
            {isEnabled('contact') && (
               <Suspense fallback={<SectionPlaceholder minHeight="480px" />}>
                  <Contact />
               </Suspense>
            )}
         </main>
         <Suspense fallback={null}>
            <Footer />
         </Suspense>
         <Suspense fallback={null}>
            <BackToTopButton />
         </Suspense>
      </>
   )
}

export default App
