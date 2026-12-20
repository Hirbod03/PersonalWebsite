import { Fragment } from 'react';
// Import CSS module for styling
import styles from './SkillsStyles.module.css';
// Import checkmark icons for dark and light themes
import checkMarkIconDark from '../../assets/checkmark-dark.svg';
import checkMarkIconLight from '../../assets/checkmark-light.svg';
// Import SkillList component to display individual skills
import SkillList from '../../common/SkillList';
// Import custom hook to get current theme
import { useTheme } from '../../common/ThemeContext';

// Kept short on purpose: the strongest skills from the resume, three groups
const skillGroups = [
  { label: 'Languages', skills: ['Java', 'Python', 'TypeScript', 'SQL'] },
  { label: 'Testing', skills: ['Perfecto', 'Playwright', 'Postman', 'Jest'] },
  { label: 'Web and tools', skills: ['React', 'Node.js', 'Jira', 'Git'] },
];

function Skills() {
  // Get current theme from context
  const { theme } = useTheme();
  // Select checkmark icon based on theme
  const checkMarkIcon = theme === 'light' ? checkMarkIconLight : checkMarkIconDark;

  return (
    // Main container for the Skills section
    <section id="skills" className={styles.container} aria-label="Skills section">
      {/* Section title */}
      <h1 className="sectionTitle">Skills</h1>
      {skillGroups.map((group, i) => (
        <Fragment key={group.label}>
          {i > 0 && <hr />}
          <div className={styles.skillList} aria-label={group.label}>
            {group.skills.map(skill => (
              <SkillList key={skill} src={checkMarkIcon} skill={skill} />
            ))}
          </div>
        </Fragment>
      ))}
    </section>
  );
}

export default Skills;
