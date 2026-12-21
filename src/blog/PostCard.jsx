import { Link } from 'react-router-dom';
import styles from './Blog.module.css';
import { formatDate } from './posts.js';

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

// One post as a card, styled to match the project cards
function PostCard({ post }) {
  return (
    <Link className={styles.card} to={`/blog/${post.slug}`}>
      <div className={styles.cardTop}>
        <time className={styles.meta} dateTime={post.date}>{formatDate(post.date)}</time>
        <span className={styles.meta} aria-hidden="true">·</span>
        <span className={styles.meta}>{post.readingMinutes} min read</span>
        {post.draft && <span className={styles.draft}>Draft</span>}
        <span className={styles.arrow}><ArrowIcon /></span>
      </div>
      <h3 className={styles.cardTitle}>{post.title}</h3>
      {post.summary && <p className={styles.cardDesc}>{post.summary}</p>}
      {post.tags.length > 0 && (
        <ul className={styles.tags} aria-label="Tags">
          {post.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
      )}
    </Link>
  );
}

export default PostCard;
