import styles from './ExperienceStyles.module.css';

// Array of experience objects, each representing a job or internship
const experiences = [
  {
    title: 'Mobile Quality Engineer',
    company: 'TCS',
    responsibilities: [
      'Test iOS and Android apps through functional, regression and exploratory passes',
      'Automate real-device tests with Perfecto and verify APIs with Postman',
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

// Functional component to display experience section
const Experience = () => {
  return (
    <section id="experience" className={styles.container} aria-label="Experience section">
      {/* Section title */}
      <h1 className="sectionTitle">Experience</h1>
      <div className={styles.experienceList}>
        {/* Map through experiences and render each as a card */}
        {experiences.map((experience, index) => (
          <article key={index} className={styles.experienceCard} aria-label={`${experience.title} at ${experience.company}`}>
            {/* Job title */}
            <h3>{experience.title}</h3>
            <p>
              {/* Company name as a link */}
              <a
                href={experience.companyLink}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.companyLink}
                aria-label={`Visit ${experience.company} website`}
              >
                {experience.company}
              </a>
              {/* Type of employment */}
              {experience.typeOfEmployment && (
                <span className={styles.employmentDetails}>
                  &nbsp;- {experience.typeOfEmployment}
                </span>
              )}
            </p>
            {/* Employment duration */}
            <p className={styles.employmentDetails}>
              <span>{experience.employmentDuration}</span>
            </p>
            {/* List of responsibilities */}
            <ul className={styles.responsibilities}>
              {experience.responsibilities.map((responsibility, idx) => (
                <li key={idx}>{responsibility}</li>
              ))}
            </ul>
              </article>
        ))}
      </div>
        </section>
  );
};

export default Experience;