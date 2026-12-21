import styles from './ProjectsStyles.module.css';
import { useTheme } from '../../common/ThemeContext.jsx';

const GITHUB = 'https://github.com/Hirbod03';

// Picked from github.com/Hirbod03: public, finished work that shows range
const featured = {
  name: 'Pulse',
  kind: 'macOS menu bar app',
  description:
    'A tiny, native command centre for the Mac menu bar. Live CPU, GPU, memory, disk, network and battery stats, plus top processes, one click away.',
  points: [
    'Live gauges and history graphs, refreshed every 1 to 5 seconds',
    'Top processes with app icons, plus a privacy toggle for screen sharing',
    'No Dock icon, no network access, no telemetry',
  ],
  tags: ['Swift', 'SwiftUI', 'macOS'],
  repo: `${GITHUB}/pulse`,
  release: `${GITHUB}/pulse/releases/latest`,
  images: {
    light: '/assets/projects/pulse-panel-light.webp',
    dark: '/assets/projects/pulse-panel-dark.webp',
  },
};

const projects = [
  {
    name: 'Shell in C',
    language: 'C',
    description:
      'A POSIX-style shell written from scratch: builtins, PATH lookup, quoting, pipelines, > >> 2> redirection and tab completion in raw terminal mode.',
    tags: ['C', 'POSIX', 'CMake'],
    link: `${GITHUB}/shell-c`,
  },
  {
    name: 'PitchViz',
    language: 'React',
    description:
      'See how football pitches really compare in size. Overlay famous stadiums to scale and anchor them by centre or corner.',
    tags: ['React', 'JavaScript'],
    link: '/pitchviz',
    live: true,
  },
  {
    name: 'HeroSurfer',
    language: 'JavaScript',
    description:
      'A superhero-themed to-do Chrome extension with task priorities and notes, saved to Chrome storage between sessions.',
    tags: ['JavaScript', 'Chrome Extension'],
    link: `${GITHUB}/HeroSurfer`,
  },
  {
    name: 'Minesweeper',
    language: 'C++',
    description:
      'Classic Minesweeper with a Qt GUI: flags, explosions, restart, and a configurable grid size and mine count.',
    tags: ['C++', 'Qt'],
    link: `${GITHUB}/MyMinesweeper`,
  },
  {
    name: 'TA Manager',
    language: 'SQL',
    description:
      'A MySQL database for managing university teaching assistants, from ER design and constraints to views and 15 analytical queries.',
    tags: ['SQL', 'MySQL'],
    link: `${GITHUB}/TAMDB`,
  },
];

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

function Projects() {
  const { theme } = useTheme();

  return (
    <section id="projects" className="section" aria-label="Projects section">
      <div className="page">
        <div className="sectionHead">
          <span className="sectionIndex">02</span>
          <h1 className="sectionTitle">Projects</h1>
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
              <a className="btn btnPrimary" href={featured.release} target="_blank" rel="noopener noreferrer">
                Download
              </a>
              <a className="btn btnGhost" href={featured.repo} target="_blank" rel="noopener noreferrer">
                Source <ArrowIcon />
              </a>
            </div>
          </div>
          <div className={styles.shot} aria-hidden="true">
            <img
              src={featured.images[theme === 'dark' ? 'dark' : 'light']}
              alt=""
              width="368"
              height="908"
              loading="lazy"
              decoding="async"
            />
          </div>
        </article>

        <div className={styles.grid}>
          {projects.map(project => {
            const external = !project.live;
            return (
              <a
                key={project.name}
                className={styles.card}
                href={project.link}
                {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                aria-label={`${project.name}${project.live ? ' (live demo)' : ' on GitHub'}`}
              >
                <div className={styles.cardTop}>
                  <span className={styles.language}>
                    <span className={styles.langDot} data-lang={project.language} />
                    {project.language}
                  </span>
                  {project.live && <span className={styles.live}>Live</span>}
                  <span className={styles.arrow}><ArrowIcon /></span>
                </div>
                <h3 className={styles.cardTitle}>{project.name}</h3>
                <p className={styles.cardDesc}>{project.description}</p>
                <ul className={styles.tags}>
                  {project.tags.map(tag => <li key={tag}>{tag}</li>)}
                </ul>
              </a>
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
