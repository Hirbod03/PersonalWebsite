import Screenshots from './Screenshots.jsx';
import styles from './ProjectsStyles.module.css';
import { sectionNumber } from '../../sections.config';

const GITHUB = 'https://github.com/Hirbod03';

// Picked from github.com/Hirbod03: one featured project plus the three strongest others.
// Everything else is one click away via the link below them.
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
  // Each has a -light and a -dark version in the folder
  folder: '/assets/projects/someview',
  screens: [
    { id: 'cafe', color: 'violet', caption: 'Tap a real screen apart', alt: 'A café order screen with each of its components outlined, three of them found' },
    { id: 'inspector', color: 'magenta', caption: 'See why each part is there', alt: 'A panel over the café explaining why its title is a Text view, with the code' },
    { id: 'lesson', color: 'blue', caption: 'Play with live components', alt: 'The Toggle lesson, with a working toggle, its settings and its SwiftUI code' },
    { id: 'learn', color: 'green', caption: 'Follow a path, step by step', alt: 'The Learn tab, with the next step to continue and the first stage of the path' },
    { id: 'practice', color: 'yellow', caption: 'Test what you remember', alt: 'A practice question about toggles, answered correctly and explained' },
    { id: 'library', color: 'magenta', caption: 'Look anything up', alt: 'The Library tab, with chapters, the café, iOS lingo and a drawing for each lesson' },
    { id: 'schemes', color: 'violet', caption: 'Pick your colors', alt: 'The Color scheme page, with five schemes to choose from' },
  ],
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
    name: 'Pulse',
    language: 'Swift',
    description:
      'A tiny, native command centre for the Mac menu bar. Live CPU, GPU, memory, disk, network and battery stats, plus top processes, one click away.',
    tags: ['Swift', 'SwiftUI', 'macOS'],
    link: `${GITHUB}/pulse`,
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
            <div className={styles.featuredIntro}>
              <span className={styles.eyebrow}>Featured · {featured.kind}</span>
              <h3 className={styles.featuredTitle}>{featured.name}</h3>
              <p className={styles.featuredDesc}>{featured.description}</p>
            </div>
            <div className={styles.featuredDetails}>
              <ul className={styles.points}>
                {featured.points.map(point => <li key={point}>{point}</li>)}
              </ul>
              <ul className={styles.tags} aria-label="Built with">
                {featured.tags.map(tag => <li key={tag}>{tag}</li>)}
              </ul>
              <div className={styles.featuredActions}>
                <a className="btn btnPrimary" href={featured.repo} target="_blank" rel="noopener noreferrer" aria-label={`View on GitHub: ${featured.name}`}>
                  View on GitHub <ArrowIcon />
                </a>
                <p className={styles.status}>{featured.status}</p>
              </div>
            </div>
          </div>
          <Screenshots name={featured.name} folder={featured.folder} screens={featured.screens} />
        </article>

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
        </div>

        <p className={styles.more}>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">
            See more on GitHub <ArrowIcon />
          </a>
        </p>
      </div>
    </section>
  );
}

export default Projects;
