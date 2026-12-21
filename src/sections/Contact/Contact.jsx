import styles from './ContactStyles.module.css';
import { posts } from '../../blog/posts.js';

// Contact moves to 05 when the blog section is showing above it
const hasPosts = posts.length > 0;

function Contact() {
  return (
    <section id="contact" className="section" aria-label="Contact section">
      <div className="page">
        <div className="sectionHead">
          <span className="sectionIndex">{hasPosts ? '05' : '04'}</span>
          <h1 className="sectionTitle">Contact</h1>
          <span className="sectionRule" aria-hidden="true" />
        </div>
        {/* Contact form using Formspree for submissions */}
        <form className={styles.form} action="https://formspree.io/f/xnnajjde" method="POST">
          <div className={styles.row}>
            <label className={styles.field}>
              <span>Name</span>
              <input type="text" name="name" id="name" placeholder="Name" autoComplete="name" required />
            </label>
            <label className={styles.field}>
              <span>Email</span>
              <input type="email" name="email" id="email" placeholder="Email" autoComplete="email" required />
            </label>
          </div>
          <label className={styles.field}>
            <span>Message</span>
            <textarea name="message" id="message" placeholder="Message" rows={6} required />
          </label>
          <button className={`btn btnPrimary ${styles.submit}`} type="submit">
            Submit
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>
      </div>
    </section>
  );
}

export default Contact;
