// Turn a section on or off by setting `enabled`. Turning one off removes it from the page and the
// navbar, and the remaining sections renumber themselves (01, 02, ...).
export const sections = [
  { id: 'hero', label: 'Home', enabled: true },
  { id: 'experience', label: 'Experience', enabled: true },
  { id: 'projects', label: 'Projects', enabled: true },
  { id: 'skills', label: 'Skills', enabled: false },
  { id: 'contact', label: 'Contact', enabled: false },
];

export const enabledSections = sections.filter(section => section.enabled);

export const isEnabled = id => enabledSections.some(section => section.id === id);

// The number beside a section's heading. The hero has no number, so it isn't counted.
export const sectionNumber = id => {
  const numbered = enabledSections.filter(section => section.id !== 'hero');
  return String(numbered.findIndex(section => section.id === id) + 1).padStart(2, '0');
};
