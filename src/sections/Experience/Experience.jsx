import styles from './ExperienceStyles.module.css';

// Array of experience objects, each representing a job or internship
const experiences = [
  {
    title: 'Quality Engineer, Mobile',
    company: 'Tata Consultancy Services',
    responsibilities: [
      'Design and run functional, regression and exploratory tests for a client mobile app on iOS and Android',
      'Automate tests on real devices with Perfecto across many device and OS combinations',
      'Verify the backend services behind mobile features with Postman',
      'Triage and track defects in Jira with developers and product owners through to sign-off',
    ],
    typeOfEmployment: 'Full-time',
    employmentDuration: 'Jun 2026 - Present',
    companyLink: 'https://www.tcs.com/',
  },
  {
    title: 'Object Tester',
    company: 'Xtract One Technologies',
    responsibilities: [
      'Ran standardized, repeatable test protocols to build datasets for AI-based threat detection',
      'Documented every walkthrough so engineers had accurate, reproducible data for model training',
      'Worked with Engineering to refine test procedures and improve lab throughput',
    ],
    typeOfEmployment: 'Contract',
    employmentDuration: 'Feb 2026 - May 2026',
    companyLink: 'https://xtractone.com/',
  },
  {
    title: 'Frontend Developer',
    company: 'Immensa Group',
    responsibilities: [
      'Designed and developed a responsive website using React & Tailwind',
      'Collaborated with founder to align implementation with business goals',
      'Deployed website and provided ongoing maintenance and support',
    ],
    typeOfEmployment: 'Freelance',
    employmentDuration: 'June 2025 - Dec 2025',
    companyLink: 'https://www.immensagroup.com/',
  },
  {
    title: 'QA Automation Developer',
    company: 'Golf 918',
    responsibilities: [
      'Built a CI/CD pipeline with GitHub Actions that caught regressions before production releases',
      'Developed a Playwright suite covering 80% of core workflows, cutting release validation time',
      'Defined API testing standards with backend engineers',
    ],
    typeOfEmployment: 'Intern',
    employmentDuration: 'Sep 2024 - Dec 2024',
    companyLink: 'https://www.golf918.com/',
  },
  {
    title: 'Volunteer Advisor',
    company: 'JA Central Ontario',
    responsibilities: [
      'Mentor a group of 4 students through JA programs on entrepreneurship and career readiness',
      'Coach students on teamwork, problem solving and presenting ideas',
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