import styles from './ExperienceStyles.module.css';
import { sectionNumber } from '../../sections.config';

// Array of experience objects, each representing a job or internship
const experiences = [
  {
    title: 'Mobile Quality Engineer',
    company: 'TCS',
    responsibilities: [
      'Test iOS and Android banking apps across devices and OS versions, from new features to release regressions',
      'Write Java and Appium UI tests with the Page Object Model: page objects for locators, plus step and test objects',
      'Automate real-device runs on Perfecto, validate backend APIs with Postman and triage defects with developers',
    ],
    typeOfEmployment: 'Full-time',
    employmentDuration: 'Jun 2026 - Present',
    companyLink: 'https://www.tcs.com/',
  },
  {
    title: 'Object Tester',
    company: 'Xtract One',
    responsibilities: [
      'Ran repeatable test protocols to build datasets for AI threat detection',
      'Refined lab procedures with Engineering to improve throughput',
    ],
    typeOfEmployment: 'Contract',
    employmentDuration: 'Feb 2026 - Jun 2026',
    companyLink: 'https://xtractone.com/',
  },
  {
    title: 'QA Automation Developer',
    company: 'Golf 918',
    responsibilities: [
      'Built a GitHub Actions CI/CD pipeline that caught regressions before release',
      'Wrote a Playwright suite covering 80% of core workflows',
    ],
    typeOfEmployment: 'Intern',
    employmentDuration: 'Sep 2024 - Dec 2024',
    companyLink: 'https://www.golf918.com/',
  },
  {
    title: 'Volunteer Advisor',
    company: 'JA Central Ontario',
    responsibilities: [
      'Mentor a group of ~30 students on entrepreneurship and career readiness',
      'Coach teamwork, problem solving and presenting ideas',
    ],
    typeOfEmployment: 'Volunteer',
    employmentDuration: 'Oct 2026 - Present',
    companyLink: 'https://jacentralontario.org/',
  },
];

const Experience = () => {
  return (
    <section id="experience" className="section" aria-label="Experience section">
      <div className="page">
        <div className="sectionHead">
          <span className="sectionIndex">{sectionNumber('experience')}</span>
          <h1 className="sectionTitle">Experience</h1>
          <span className="sectionRule" aria-hidden="true" />
        </div>
        <div className={styles.list}>
          {experiences.map(experience => (
            <article
              key={`${experience.company}-${experience.title}`}
              className={styles.card}
              aria-label={`${experience.title} at ${experience.company}`}
            >
              <div className={styles.meta}>
                <span className={styles.dates}>{experience.employmentDuration}</span>
                {experience.typeOfEmployment && (
                  <span className={styles.badge}>{experience.typeOfEmployment}</span>
                )}
              </div>
              <h3 className={styles.title}>{experience.title}</h3>
              <a
                href={experience.companyLink}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.company}
                aria-label={`Visit ${experience.company} website`}
              >
                {experience.company}
                <span aria-hidden="true"> ↗</span>
              </a>
              <ul className={styles.responsibilities}>
                {experience.responsibilities.map(responsibility => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
