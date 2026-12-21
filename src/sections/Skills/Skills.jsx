import styles from './SkillsStyles.module.css';

// Kept short on purpose: the strongest skills from the resume, three groups
const skillGroups = [
  { label: 'Languages', skills: ['Java', 'Python', 'TypeScript', 'SQL'] },
  { label: 'Testing', skills: ['Perfecto', 'Playwright', 'Postman', 'Jest'] },
  { label: 'Web and tools', skills: ['React', 'Node.js', 'Jira', 'Git'] },
];

function Skills() {
  return (
    <section id="skills" className="section" aria-label="Skills section">
      <div className="page">
        <div className="sectionHead">
          <span className="sectionIndex">03</span>
          <h1 className="sectionTitle">Skills</h1>
          <span className="sectionRule" aria-hidden="true" />
        </div>
        <div className={styles.groups}>
          {skillGroups.map(group => (
            <div key={group.label} className={styles.group}>
              <h3 className={styles.label}>{group.label}</h3>
              <ul className={styles.chips} aria-label={group.label}>
                {group.skills.map(skill => (
                  <li key={skill} className={styles.chip}>{skill}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;
