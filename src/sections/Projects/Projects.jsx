import { useState } from 'react';
import CafeDialog from './CafeDialog.jsx';
import styles from './ProjectsStyles.module.css';
import { sectionNumber } from '../../sections.config';
import { useTheme } from '../../common/ThemeContext.jsx';

const GITHUB = 'https://github.com/Hirbod03';

// Picked from github.com/Hirbod03: one featured project plus the two strongest others.
// Everything else is one click away via the "More on GitHub" card.
const featured = {
  name: 'SomeView',
  kind: 'iPhone and iPad app',
  description:
    'Learn iOS components by using them. Tap a real screen apart to see what it\'s made of, change live components and watch their SwiftUI code follow along.',
  points: [
    'A path from how iOS works to apps with many screens',
    '20 lessons with live demos, and 80 practice questions',
    'No accounts, no analytics, no third-party packages',
  ],
  tags: ['Swift', 'SwiftUI', 'iOS'],
  status: 'In beta. For now, you build it yourself with Xcode.',
  repo: `${GITHUB}/SomeView`,
  images: {
    light: '/assets/projects/someview-light.webp',
    dark: '/assets/projects/someview-dark.webp',
  },
};

const projects = [
  {
    name: 'PitchViz',
    language: 'React',
    description:
    'See how football pitches really compare in size. Overlay stadiums and other sports to scale, spot exactly where they differ, and share the link.',
    tags: ['React', 'JavaScript'],
    link: '/pitchviz',
    live: true,
  },
  {
    name: 'C-Shell',
    language: 'C',
    description:
      'She sells seashells by the seashore. The shells she sells are surely seashells. So if she sells shells on the seashore, I\'m sure she sells seashore shells.',
    tags: ['C', 'POSIX', 'CMake'],
    link: `${GITHUB}/shell-c`,
  },
];

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

function Projects() {
  const { theme } = useTheme();
  const [isCafeOpen, setIsCafeOpen] = useState(false);

  return (
    <section id="projects" className="section" aria-label="Projects section">
      <div className="page">
        <div className="sectionHead">
          <span className="sectionIndex">{sectionNumber('projects')}</span>
          <h2 className="sectionTitle">Projects</h2>
          <span className="sectionRule" aria-hidden="true" />
        </div>

        <article className={styles.featured} aria-label={`${featured.name}, featured project`}>
          <div className={styles.featuredText}>
            <span className={styles.eyebrow}>Featured · {featured.kind}</span>
            <h3 className={styles.featuredTitle}>{featured.name}</h3>
            <p className={styles.featuredDesc}>{featured.description}</p>
            <ul className={styles.points}>
              {featured.points.map(point => <li key={point}>{point}</li>)}
            </ul>
            <ul className={styles.tags} aria-label="Built with">
              {featured.tags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
            <div className={styles.featuredActions}>
              <button type="button" className="btn btnPrimary" aria-haspopup="dialog" onClick={() => setIsCafeOpen(true)}>
                Take a screen apart
              </button>
              <a className="btn btnGhost" href={featured.repo} target="_blank" rel="noopener noreferrer" aria-label={`Source code for ${featured.name}`}>
                Source <ArrowIcon />
              </a>
            </div>
            <p className={styles.status}>{featured.status}</p>
          </div>
          {/* A bigger target for the button above, which is the one for keyboards and screen readers */}
          <div className={styles.shot} aria-hidden="true" onClick={() => setIsCafeOpen(true)}>
            <img
              src={featured.images[theme === 'dark' ? 'dark' : 'light']}
              alt=""
              width="736"
              height="1601"
              loading="lazy"
              decoding="async"
            />
            <span className={styles.shotHint}>Tap to take it apart</span>
          </div>
        </article>

        <CafeDialog isOpen={isCafeOpen} onClose={() => setIsCafeOpen(false)} repo={featured.repo} />

        <div className={styles.grid}>
          {projects.map(project => {
            const external = !project.live;
            return (
              <article key={project.name} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.language}>
                    <span className={styles.langDot} data-lang={project.language} />
                    {project.language}
                  </span>
                  {project.live && <span className={styles.live}>Live</span>}
                  <span className={styles.arrow}><ArrowIcon /></span>
                </div>
                {/* The link covers the whole card, but only the name is inside it. A label on a link that
                    wrapped the card would hide the description from screen readers. */}
                <h3 className={styles.cardTitle}>
                  <a
                    className={styles.cardLink}
                    href={project.link}
                    {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                    aria-label={`${project.name}${project.live ? ' (live demo)' : ' on GitHub'}`}
                  >
                    {project.name}
                  </a>
                </h3>
                <p className={styles.cardDesc}>{project.description}</p>
                <ul className={styles.tags} aria-label="Built with">
                  {project.tags.map(tag => <li key={tag}>{tag}</li>)}
                </ul>
              </article>
            );
          })}

          <a className={`${styles.card} ${styles.more}`} href={GITHUB} target="_blank" rel="noopener noreferrer">
            <span className={styles.moreText}>More on GitHub</span>
            <span className={styles.moreHandle}>@Hirbod03</span>
            <span className={styles.arrow}><ArrowIcon /></span>
          </a>
        </div>
      </div>
    </section>
  );
}

export default Projects;
