import { Suspense, lazy } from 'react'
import './App.css'

// Eager components (above the fold)
import Navbar from './sections/navBar/navBar'
import Hero from './sections/Hero/Hero'

// Lazy-load below-the-fold sections to shorten the critical path
const Experience = lazy(() => import('./sections/Experience/Experience'))
const Projects = lazy(() => import('./sections/Projects/Projects'))
const Skills = lazy(() => import('./sections/Skills/Skills'))
const Blog = lazy(() => import('./sections/Blog/Blog'))
const Contact = lazy(() => import('./sections/Contact/Contact'))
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
            <Hero />
            <Suspense fallback={<SectionPlaceholder minHeight="520px" />}>
               <Experience />
            </Suspense>
            <Suspense fallback={<SectionPlaceholder minHeight="900px" />}>
               <Projects />
            </Suspense>
            <Suspense fallback={<SectionPlaceholder minHeight="320px" />}>
               <Skills />
            </Suspense>
            <Suspense fallback={null}>
               <Blog />
            </Suspense>
            <Suspense fallback={<SectionPlaceholder minHeight="480px" />}>
               <Contact />
            </Suspense>
         </main>
         <Suspense fallback={null}>
            <BackToTopButton />
         </Suspense>
      </>
   )
}

export default App
